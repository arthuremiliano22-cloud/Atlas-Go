import React, { useState } from "react";
import { 
  TrendingUp, 
  Droplet, 
  CheckCircle, 
  Plus, 
  Trash2, 
  Activity, 
  Scale, 
  Heart,
  ChevronLeft,
  Coffee,
  Calendar
} from "lucide-react";
import { TrackingData, WeightLog, ApiResponseData } from "../types";

interface TrackingViewProps {
  trackingData: TrackingData;
  setTrackingData: React.Dispatch<React.SetStateAction<TrackingData>>;
  generatedPlan: ApiResponseData["data"] | null;
  onBackToLanding: () => void;
  onAdjustProfile: () => void;
  selectedDayIndex?: number;
  isEmbedded?: boolean;
}

export default function TrackingView({
  trackingData,
  setTrackingData,
  generatedPlan,
  onBackToLanding,
  onAdjustProfile,
  selectedDayIndex = 0,
  isEmbedded = false
}: TrackingViewProps) {
  
  // Local state for the new log form
  const [newWeight, setNewWeight] = useState("");
  const [newFeeling, setNewFeeling] = useState<WeightLog["feeling"]>("bem");
  const [newWaist, setNewWaist] = useState("");
  const [newChest, setNewChest] = useState("");
  const [newArms, setNewArms] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Quick hydration helper buttons
  const addWater = (amountMl: number) => {
    setTrackingData(prev => {
      const updated = {
        ...prev,
        waterIntakeToday: Math.min(prev.waterIntakeToday + amountMl, 8000)
      };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });
  };

  const resetWater = () => {
    setTrackingData(prev => {
      const updated = { ...prev, waterIntakeToday: 0 };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });
  };

  // Habit check handler
  const toggleHabit = (habitId: string) => {
    setTrackingData(prev => {
      const alreadyChecked = prev.habitsChecked.includes(habitId);
      const updatedHabits = alreadyChecked
        ? prev.habitsChecked.filter(h => h !== habitId)
        : [...prev.habitsChecked, habitId];
      
      const updated = { ...prev, habitsChecked: updatedHabits };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });
  };

  // Meal check handler
  const toggleMealComplete = (mealName: string) => {
    setTrackingData(prev => {
      const alreadyCompleted = prev.completedMeals.includes(mealName);
      const updatedMeals = alreadyCompleted
        ? prev.completedMeals.filter(m => m !== mealName)
        : [...prev.completedMeals, mealName];
      
      const updated = { ...prev, completedMeals: updatedMeals };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });
  };

  // Add new progress log
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight || isNaN(Number(newWeight))) {
      setFeedbackMsg("Por favor, digite um peso válido.");
      return;
    }

    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}`;

    const newLogItem: WeightLog = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      date: formattedDate,
      weight: parseFloat(newWeight),
      feeling: newFeeling,
      waist: newWaist ? `${newWaist} cm` : undefined,
      chest: newChest ? `${newChest} cm` : undefined,
      arms: newArms ? `${newArms} cm` : undefined,
      notes: newNotes || undefined
    };

    setTrackingData(prev => {
      // Add and keep logs sorted by ID / date
      const updatedLogs = [...prev.weightHistory, newLogItem];
      const updated = {
        ...prev,
        weightHistory: updatedLogs,
        // If we add weight, let's bump the streak as a healthy daily logging habit
        currentStreakDays: prev.currentStreakDays + 1
      };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });

    // Reset fields
    setNewWeight("");
    setNewWaist("");
    setNewChest("");
    setNewArms("");
    setNewNotes("");
    setFeedbackMsg("Progresso registrado com sucesso!");
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Delete weight log
  const handleDeleteLog = (id: string) => {
    setTrackingData(prev => {
      const updatedLogs = prev.weightHistory.filter(l => l.id !== id);
      const updated = { ...prev, weightHistory: updatedLogs };
      localStorage.setItem("atlas_go_tracking", JSON.stringify(updated));
      return updated;
    });
  };

  // Derived tracking values
  const currentWeight = trackingData.weightHistory.length > 0
    ? trackingData.weightHistory[trackingData.weightHistory.length - 1].weight
    : 80;

  const targetWeight = trackingData.targetWeight;
  const initialWeight = trackingData.weightHistory.length > 0
    ? trackingData.weightHistory[0].weight
    : 82;

  // Percentage of goals met
  const totalWeightToLose = Math.abs(initialWeight - targetWeight) || 1;
  const lostSoFar = Math.abs(initialWeight - currentWeight);
  const percentWeightReached = Math.round(Math.min((lostSoFar / totalWeightToLose) * 100, 100));

  // Find active day plan
  const activeDayPlan = (generatedPlan?.aiResponse.weeklyPlan && generatedPlan.aiResponse.weeklyPlan[selectedDayIndex])
    ? generatedPlan.aiResponse.weeklyPlan[selectedDayIndex]
    : null;

  // Determine standard dietary meal items
  const mealItems = activeDayPlan?.dietaryPlan || generatedPlan?.aiResponse.weeklyPlan?.[0]?.dietaryPlan || [
    { mealName: "Café da manhã", recipeName: "Omelete de Claras e Aveia" },
    { mealName: "Lanche da manhã", recipeName: "Iogurte Proteico com Pera" },
    { mealName: "Almoço", recipeName: "Frango Grelhado, Arroz e Brócolis" },
    { mealName: "Lanche da tarde", recipeName: "Shaker de Whey Protein e Banana" },
    { mealName: "Jantar", recipeName: "Patinho Moído, Purê de Mandioca" },
    { mealName: "Ceia", recipeName: "Albumina ou Abacate com Cacau" }
  ];

  // Render weight history graph using coordinates in SVG
  const weightLogs = trackingData.weightHistory;
  const targetW = trackingData.targetWeight;
  const weights = weightLogs.map((log) => log.weight);
  
  const minWeight = Math.min(...weights, targetW) - 1.5;
  const maxWeight = Math.max(...weights, targetW) + 1.5;
  const weightRange = maxWeight - minWeight || 1;

  const svgWidth = 520;
  const svgHeight = 160;
  
  const points = weightLogs.map((log, index) => {
    const x = weightLogs.length > 1 ? (index / (weightLogs.length - 1)) * (svgWidth - 40) + 20 : svgWidth / 2;
    const y = svgHeight - 30 - ((log.weight - minWeight) / weightRange) * (svgHeight - 50);
    return { x, y, weight: log.weight, date: log.date, feeling: log.feeling };
  });

  const polylinePointsStr = points.map(p => `${p.x},${p.y}`).join(" ");
  const targetY = svgHeight - 30 - ((targetW - minWeight) / weightRange) * (svgHeight - 50);

  // Habits configuration (Dynamically personalized with user's questionnaire details and selected active day)
  const inputs = generatedPlan?.inputs;
  
  const habitsList = [
    { 
      id: "treino", 
      name: activeDayPlan 
        ? activeDayPlan.workoutFocus.toLowerCase().includes("descanso") || activeDayPlan.workoutFocus.toLowerCase().includes("off")
          ? "Dia de Descanso / Recuperação Muscular 🧘‍♂️"
          : `Treino de hoje concluído (${activeDayPlan.workoutFocus}) 🏋️‍♂️` 
        : inputs 
          ? `Treino de hoje concluído (${inputs.frequency}x/sem) 🏋️‍♂️` 
          : "Treino do Dia Concluído 🏋️‍♂️", 
      label: activeDayPlan
        ? activeDayPlan.workoutFocus.toLowerCase().includes("descanso") || activeDayPlan.workoutFocus.toLowerCase().includes("off")
          ? "Foco em mobilidade, descanso e regeneração ativa" 
          : `Foco total nos treinos de ${activeDayPlan.workoutFocus}`
        : "Musculação focada de alta performance" 
    },
    { 
      id: "cardio", 
      name: inputs?.goal === "emagrecimento" || inputs?.goal === "definição"
        ? "Cárdio estratégico queimador finalizado 🏃‍♂️"
        : "Cárdio regenerativo para circulação concluído 🚶‍♂️", 
      label: inputs?.goal === "emagrecimento" || inputs?.goal === "definição"
        ? "Cardio acelerado pós-treino ou em jejum para queima" 
        : "Foco em recuperação ativa e saúde do coração" 
    },
    { 
      id: "suplementou", 
      name: inputs?.supplements && inputs.supplements.length > 0 
        ? `Suplementos em dia (${inputs.supplements.slice(0, 3).join(", ")}${inputs.supplements.length > 3 ? "..." : ""}) 💊` 
        : "Suplementação & Nutrientes Diários 💊", 
      label: inputs?.supplements && inputs.supplements.length > 0
        ? `Suporte celular de: ${inputs.supplements.join(", ")}`
        : "Whey, Creatina e micronutrientes agendados" 
    },
    { 
      id: "sono", 
      name: `Janela de sono e repouso de qualidade (${inputs?.goal === "hipertrofia" ? "8h+" : "7h+"}) 😴`, 
      label: inputs?.goal === "hipertrofia" 
        ? "Otimização máxima de síntese proteica e liberação de GH" 
        : "Regeneração do sistema nervoso central e controle de fadiga" 
    },
    { 
      id: "dieta_limpa", 
      name: inputs?.dietaryRestrictions 
        ? `Dieta Limpa sem furos (${inputs.dietaryRestrictions}) 🥗`
        : "Planejamento alimentar 100% batido 🥗", 
      label: inputs?.mealsCount
        ? `Consumir exatamente as ${inputs.mealsCount} refeições previstas no seu plano`
        : "Consumo calórico rigorosamente de acordo com o plano" 
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in text-slate-100 py-4 max-w-7xl mx-auto">
      
      {/* Title Header with interactive context */}
      {isEmbedded ? (
        <div className="border-t border-slate-800 pt-10 mt-10">
          <span className="text-[10px] font-black tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded">
            DESAFIOS DIÁRIOS & METAS
          </span>
          <h3 className="text-2xl font-black text-white tracking-tight mt-2 flex items-center gap-2">
            <TrendingUp className="text-emerald-400 shrink-0" />
            <span>Seu Diário de Acompanhamento Diário ({activeDayPlan ? activeDayPlan.day : "Hoje"})</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Marque as refeições tomadas e as tarefas concluídas de hoje para manter seu diário de progresso atualizado!
          </p>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="text-[10px] font-black tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded">
              CENTRAL DE DESAFIOS DIÁRIOS
            </span>
            <h2 className="text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2">
              <TrendingUp className="text-emerald-400 shrink-0" />
              <span>Seus Desafios Diários IA</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Personalizado de acordo com sua ficha biométrica. Marque os hábitos concluidos para calibrar sua regularidade de performance.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onBackToLanding}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border-2 border-slate-800 hover:border-slate-700 text-slate-350 hover:text-white rounded-xl text-xs font-extrabold hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer flex items-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
            >
              <ChevronLeft size={14} />
              <span>Menu Inicial</span>
            </button>
            <button
              onClick={onAdjustProfile}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-450 hover:to-emerald-350 text-slate-950 font-black rounded-xl text-xs hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer flex items-center shadow-lg shadow-emerald-500/15 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              Plano Personalizado ➔
            </button>
          </div>
        </div>
      )}

      {/* Quick Dashboard Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Weight Progression Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Peso Atual</span>
              <Scale size={14} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-white mt-1">
              {currentWeight} <span className="text-xs font-medium text-slate-400">kg</span>
            </p>
          </div>
          <div className="mt-2 text-[10px] text-slate-400 flex justify-between">
            <span>Meta: {targetWeight} kg</span>
            <span className="text-emerald-400 font-bold">-{Math.max(0, currentWeight - targetWeight).toFixed(1)}kg left</span>
          </div>
        </div>

        {/* Dynamic Water Tracker Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Água Hoje</span>
              <Droplet size={14} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-blue-400 mt-1">
              {trackingData.waterIntakeToday / 1000}L <span className="text-xs font-medium text-slate-500">/ {trackingData.waterGoalMl / 1000}L</span>
            </p>
          </div>
          <div className="mt-2">
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-400 h-full transition-all duration-300"
                style={{ width: `${Math.min((trackingData.waterIntakeToday / trackingData.waterGoalMl) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Regularity log score */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Fidelidade Alimentar</span>
              <CheckCircle size={14} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              {Math.round((trackingData.completedMeals.length / mealItems.length) * 100)}%
            </p>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">
            {trackingData.completedMeals.length} de {mealItems.length} refeições batidas
          </p>
        </div>

        {/* Habit Streak Award Counter */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Foco Semanal</span>
              <Heart size={14} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-pink-400 mt-1">
              {trackingData.currentStreakDays} <span className="text-xs font-semibold text-slate-400">Dias</span>
            </p>
          </div>
          <p className="text-[10px] text-pink-400/80 font-semibold mt-1">
            🔥 Sequência de Diário Ativa!
          </p>
        </div>

      </div>

      {/* Main Core Elements: Chart (Left) & Input (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart container Card */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp size={16} className="text-emerald-400" />
              <span>Gráfico de Evolução de Peso</span>
            </h3>
            <p className="text-xs text-slate-400">Comparação e análise de regressão de peso corporal vs. peso objetivo.</p>
          </div>

          {/* SVG coordinate drawing zone */}
          <div className="my-6 bg-slate-950/80 rounded-2xl p-4 border border-slate-850 relative overflow-hidden flex items-center justify-center">
            
            {weightLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                Nenhum log cadastrado para gerar o gráfico de regressão. Registre seu peso agora para iniciar!
              </div>
            ) : (
              <div className="w-full">
                <svg className="w-full h-44 overflow-visible" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
                  
                  {/* Grid Lines */}
                  <line x1="20" y1="20" x2={svgWidth - 20} y2="20" stroke="#1e293b" strokeDasharray="3" />
                  <line x1="20" y1={svgHeight - 30} x2={svgWidth - 20} y2={svgHeight - 30} stroke="#1e293b" />
                  
                  {/* Weight horizontal Target line */}
                  <line 
                    x1="20" 
                    y1={targetY} 
                    x2={svgWidth - 20} 
                    y2={targetY} 
                    stroke="rgba(16, 185, 129, 0.45)" 
                    strokeDasharray="4 4" 
                    strokeWidth="1.5"
                  />
                  <text x={svgWidth - 85} y={targetY - 5} className="text-[9px] fill-emerald-400 font-extrabold tracking-wider">
                    META: {targetW} kg
                  </text>

                  {/* Weight Data Line */}
                  {weightLogs.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      points={polylinePointsStr}
                      className="transition-all duration-300"
                    />
                  )}

                  {/* Draw Nodes */}
                  {points.map((p, idx) => (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="5"
                        className="fill-slate-950 stroke-emerald-400 stroke-2 hover:fill-emerald-400 transition"
                      />
                      {/* Weight node label */}
                      <text x={p.x} y={p.y - 12} textAnchor="middle" className="text-[10px] fill-white font-black">
                        {p.weight} kg
                      </text>
                      {/* Date label */}
                      <text x={p.x} y={svgHeight - 10} textAnchor="middle" className="text-[8px] fill-slate-500 font-mono">
                        {p.date}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-850">
            <span>Início: <strong>{initialWeight} kg</strong></span>
            <span>Último Peso: <strong className="text-emerald-400">{currentWeight} kg</strong></span>
            <span>Taxa Alcançada: <strong className="text-blue-400">{percentWeightReached}%</strong></span>
          </div>
        </div>

        {/* Input Add Weight Form Card */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Plus size={16} className="text-emerald-400" />
              <span>Registrar Acompanhamento</span>
            </h3>
            <p className="text-xs text-slate-400">Adicione novas medições e métricas do seu progresso.</p>
          </div>

          {feedbackMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs py-2 px-3 rounded-xl mt-3 text-center font-bold">
              {feedbackMsg}
            </div>
          )}

          <form onSubmit={handleAddLog} className="space-y-4 mt-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                Peso Corporal de Hoje (kg)*
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={newWeight}
                onChange={e => setNewWeight(e.target.value)}
                placeholder="Ex: 79.5"
                className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[8px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                  Cintura (cm)
                </label>
                <input
                  type="number"
                  value={newWaist}
                  onChange={e => setNewWaist(e.target.value)}
                  placeholder="Ex: 84"
                  className="w-full text-[11px] bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-2 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[8px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                  Peitoral (cm)
                </label>
                <input
                  type="type"
                  value={newChest}
                  onChange={e => setNewChest(e.target.value)}
                  placeholder="Ex: 104"
                  className="w-full text-[11px] bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-2 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[8px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                  Braço (cm)
                </label>
                <input
                  type="number"
                  value={newArms}
                  onChange={e => setNewArms(e.target.value)}
                  placeholder="Ex: 38"
                  className="w-full text-[11px] bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-2 py-2 text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                Sensação Física & Fadiga
              </label>
              <select
                value={newFeeling}
                onChange={e => setNewFeeling(e.target.value as any)}
                className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="excelente">😊 Excelente (Disposição Máxima)</option>
                <option value="bem">🔋 Bem / Recuperado</option>
                <option value="cansado">💤 Cansado / Sono Leve</option>
                <option value="fadigado">⚠️ Sobrecarga / Fadiga Muscular</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                Anotações Rápidas
              </label>
              <textarea
                rows={2}
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder="Ex fora da dieta, treinou perna, suplementou creatina..."
                className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-white focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-450 hover:to-emerald-350 text-slate-950 font-black text-xs uppercase tracking-wider py-3.5 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              Gravar Medição no Histórico
            </button>
          </form>
        </div>

      </div>

      {/* Double Column: Habit Checklists vs Food Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* DAILY HABITS LISTS */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Heart size={16} className="text-pink-400" />
                <span>Hábitos Fitness Diários</span>
              </h3>
              <p className="text-[11px] text-slate-400">Verifique as tarefas para bater o 100% de consistência.</p>
            </div>
            <span className="text-[10px] font-mono text-pink-400 font-bold bg-pink-500/10 px-2 py-0.5 rounded">
              {trackingData.habitsChecked.length} / {habitsList.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {habitsList.map((habit) => {
              const isChecked = trackingData.habitsChecked.includes(habit.id);
              return (
                <div
                  key={habit.id}
                  onClick={() => toggleHabit(habit.id)}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-3 transition-all ${
                    isChecked 
                      ? "bg-pink-500/10 border-pink-500/30 text-white" 
                      : "bg-slate-950 border-slate-850 hover:bg-slate-850 hover:border-slate-750 text-slate-400"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center transition border ${
                      isChecked ? "bg-pink-500 border-pink-400 text-slate-950" : "border-slate-800 bg-slate-950"
                    }`}>
                      {isChecked && <span className="text-xs font-black">✓</span>}
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${isChecked ? "text-slate-100" : "text-slate-300"}`}>
                        {habit.name}
                      </p>
                      <p className="text-[9px] text-slate-500 font-mono">{habit.label}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <p className="text-[10px] text-slate-500 italic text-center">
              A regularidade dos hábitos ativa neurotransmissores de satisfação e disciplina.
            </p>
          </div>
        </div>

        {/* DIET FEEDING WATER & MEALS WATER GLASS TRACKER */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
          
          {/* Water log controller */}
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Droplet size={16} className="text-blue-400" />
                  <span>Hidratação Esportiva</span>
                </h3>
                <p className="text-[11px] text-slate-400">Meta de água baseada no peso e gasto celular.</p>
              </div>
              <button 
                onClick={resetWater}
                className="text-[9px] text-slate-500 hover:text-white uppercase tracking-widest font-bold font-mono transition"
              >
                Zerar Hidratação
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-2xl font-black text-blue-400">
                  {trackingData.waterIntakeToday} <span className="text-xs text-slate-500">ml</span>
                </span>
                <span className="block text-[9px] font-bold text-slate-400">
                  Restam {Math.max(0, trackingData.waterGoalMl - trackingData.waterIntakeToday)} ml para a meta sarcoplasmática
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addWater(250)}
                  className="px-3 py-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 active:scale-95 text-xs font-black rounded-xl transition cursor-pointer"
                >
                  +250ml Copo
                </button>
                <button
                  type="button"
                  onClick={() => addWater(500)}
                  className="px-3 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 active:scale-95 text-xs font-black rounded-xl transition cursor-pointer shadow-md shadow-blue-500/10"
                >
                  +500ml Garrafa
                </button>
              </div>
            </div>
          </div>

          {/* Meals checklist items */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Coffee size={12} className="text-emerald-400" />
                <span>Checklist de Refeições Prescritas</span>
              </h4>
              <span className="text-[9px] text-slate-500">Marque após ingerida</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {mealItems.map((meal, index) => {
                const isSelected = trackingData.completedMeals.includes(meal.mealName);
                return (
                  <div
                    key={index}
                    onClick={() => toggleMealComplete(meal.mealName)}
                    className={`p-2.5 rounded-xl border cursor-pointer text-xs flex items-center justify-between transition-all ${
                      isSelected 
                        ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                        : "bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      <div className={`w-4 h-4 rounded flex items-center justify-center border text-[9px] ${
                        isSelected ? "bg-emerald-500 border-emerald-400 text-slate-950" : "border-slate-800"
                      }`}>
                        {isSelected && "✓"}
                      </div>
                      <div className="truncate">
                        <span className="font-extrabold text-[9px] block uppercase text-slate-400 tracking-wider">
                          {meal.mealName}
                        </span>
                        <span className="font-semibold text-slate-200 truncate">{meal.recipeName}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* History log rows detail table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={16} className="text-emerald-400" />
              <span>Histórico de Registro e Logs Cadastrados ({weightLogs.length})</span>
            </h3>
            <p className="text-xs text-slate-400">Visualização sequencial das medidas físicas enviadas.</p>
          </div>
        </div>

        <div className="overflow-x-auto mt-4">
          {weightLogs.length === 0 ? (
            <p className="text-xs text-center text-slate-500 py-6">Nenhum log inserido até o momento.</p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-widest text-[9px]">
                  <th className="py-2.5">Data</th>
                  <th className="py-2.5">Peso</th>
                  <th className="py-2.5">Cintura</th>
                  <th className="py-2.5">Peito</th>
                  <th className="py-2.5">Braço</th>
                  <th className="py-2.5">Estado / Fadiga</th>
                  <th className="py-2.5 max-w-[120px] truncate">Observações</th>
                  <th className="py-2.5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-300">
                {weightLogs.slice().reverse().map((log) => (
                  <tr key={log.id} className="hover:bg-slate-950/40 transition">
                    <td className="py-3 font-semibold text-slate-400">{log.date}</td>
                    <td className="py-3 font-black text-white">{log.weight} kg</td>
                    <td className="py-3">{log.waist || "—"}</td>
                    <td className="py-3">{log.chest || "—"}</td>
                    <td className="py-3">{log.arms || "—"}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        log.feeling === "excelente" ? "bg-emerald-500/10 text-emerald-400" :
                        log.feeling === "bem" ? "bg-blue-500/10 text-blue-400" :
                        log.feeling === "cansado" ? "bg-orange-500/10 text-orange-400" : "bg-red-500/10 text-red-400"
                      }`}>
                        {log.feeling}
                      </span>
                    </td>
                    <td className="py-3 max-w-[120px] truncate text-slate-400 italic" title={log.notes}>
                      {log.notes || "—"}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-slate-500 hover:text-red-400 transition"
                        title="Deletar log"
                      >
                        <Trash2 size={14} className="ml-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
}
