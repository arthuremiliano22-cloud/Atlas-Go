import React from "react";
import { 
  User, 
  Activity, 
  Dumbbell, 
  Plus, 
  ChevronRight, 
  ChevronLeft,
  Flame, 
  Coffee,
  Scale,
  Sparkles,
  ClipboardList
} from "lucide-react";
import { UserFormData, SportsGoal } from "../types";

interface FormWizardProps {
  formData: UserFormData;
  setFormData: React.Dispatch<React.SetStateAction<UserFormData>>;
  formStep: number;
  setFormStep: React.Dispatch<React.SetStateAction<number>>;
  onGenerate: () => void;
  onBack: () => void;
  loading: boolean;
}

export default function FormWizard({
  formData,
  setFormData,
  formStep,
  setFormStep,
  onGenerate,
  onBack,
  loading
}: FormWizardProps) {

  const [alertMessage, setAlertMessage] = React.useState<string | null>(null);
  const toastTimeoutRef = React.useRef<number | null>(null);

  const showAlert = (message: string) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setAlertMessage(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      setAlertMessage(null);
    }, 5000);
  };

  React.useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Field change helpers
  const updateField = (field: keyof UserFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Supplement toggler
  const toggleSupplement = (supp: string) => {
    const current = formData.supplements || [];
    const updated = current.includes(supp)
      ? current.filter(s => s !== supp)
      : [...current, supp];
    updateField("supplements", updated);
  };

  // Step Navigators
  const nextStep = () => {
    // Validate Step 1
    if (formStep === 1) {
      const missingFields: string[] = [];
      if (!formData.name?.trim()) missingFields.push("Seu Nome Completo");
      if (!formData.age) missingFields.push("Sua Idade");
      if (!formData.height) missingFields.push("Altura");
      if (!formData.weight) missingFields.push("Peso Corporal Atual");
      if (!formData.sex) missingFields.push("Sexo Biológico");

      if (missingFields.length > 0) {
        showAlert("Por favor, preencha o(s) seguinte(s) campo(s) obrigatório(s): " + missingFields.join(", ") + ".");
        return;
      }
    }
    // Validate Step 2
    if (formStep === 2) {
      const missingFields: string[] = [];
      if (!formData.goal) missingFields.push("Objetivo Primário");
      if (!formData.frequency) missingFields.push("Vezes de Musculação por Semana");
      if (!formData.duration) missingFields.push("Duração Média por Treino");
      if (!formData.activityLevel) missingFields.push("Nível de Atividade Diária");

      if (missingFields.length > 0) {
        showAlert("Por favor, preencha o(s) seguinte(s) campo(s) obrigatório(s): " + missingFields.join(", ") + ".");
        return;
      }
    }
    setFormStep(prev => prev + 1);
  };

  const prevStep = () => {
    setFormStep(prev => prev - 1);
  };

  const handleFinalSubmit = () => {
    if (!formData.mealsCount) {
      showAlert("Por favor, preencha o campo obrigatório: Refeições Desejadas por Dia.");
      return;
    }
    onGenerate();
  };

  // Goals definition
  const sportsGoalsList = [
    { id: "emagrecimento", name: "Emagrecimento", desc: "Déficit calórico estruturado focando em queima lipídica rápida.", icon: "🔥" },
    { id: "hipertrofia", name: "Hipertrofia", desc: "Superávit calórico otimizado focado no ganho extremo de massa muscular.", icon: "💪" },
    { id: "definição", name: "Definição", desc: "Manutenção ou leve déficit com alta ingestão proteica para ressaltar cortes.", icon: "⚡" },
    { id: "manutenção", name: "Manutenção", desc: "Ajuste equilibrado para manter peso ideal e performar no treino.", icon: "⚖️" }
  ];

  // Activity levels definition
  const activityLevels = [
    { id: "sedentario", name: "Sedentário", desc: "Pouca ou nenhuma atividade diária fora os treinos (ex: trabalho em escritório)", multiplier: "1.2" },
    { id: "leve", name: "Atividade Leve", desc: "Fica em pé parte do dia, caminhadas ocasionais no cotidiano.", multiplier: "1.375" },
    { id: "moderado", name: "Moderadamente Ativo", desc: "Movimentação diária frequente, correria, trabalho moderadamente ativo.", multiplier: "1.55" },
    { id: "intenso", name: "Atividade Intensa", desc: "Cotidiano dinâmico, caminhadas pesadas, esforço contínuo diário.", multiplier: "1.725" },
    { id: "atleta", name: "Atleta de Elite", desc: "Esforço diário extremo, múltiplos treinos severos ou trabalho braçal integral.", multiplier: "1.9" }
  ];

  // Supplements list
  const supplementPresets = [
    { id: "Whey Protein", label: "Whey Protein 🥛", desc: "Aporte rápido de aminoácidos para síntese pós-treino" },
    { id: "Creatina", label: "Creatina Monohidratada 🔋", desc: "Aumento de força intracelular e potência muscular" },
    { id: "Cafeína e Pré-treino", label: "Cafeína / Pré-treino ⚡", desc: "Foco mental, vasodilatação e maior volume de carga" },
    { id: "Glutamina", label: "Glutamina 🛡️", desc: "Suporte à saúde intestinal e resiliência imunológica" },
    { id: "Termogênicos", label: "Termogênicos 🌶️", desc: "Otimização da taxa metabólica basal e foco térmico" },
    { id: "Multivitamínicos", label: "Complexo de Vitaminas 🍊", desc: "Micros vitais para processos catalíticos corporais" }
  ];

  return (
    <>
      {alertMessage && (
        <>
          <style>{`
            @keyframes shrinkWidth {
              from { width: 100%; }
              to { width: 0%; }
            }
            .animate-shrink-width {
              animation: shrinkWidth 5000ms linear forwards;
            }
          `}</style>
          
          <div 
            id="error-balloon-toast"
            className="fixed top-6 left-1/2 -translate-x-1/2 md:right-6 md:left-auto md:translate-x-0 z-[100] w-[90%] max-w-md bg-slate-900 border border-amber-500/40 rounded-2xl p-4.5 shadow-2xl shadow-amber-950/35 text-slate-100 flex gap-3 animate-fade-in pointer-events-auto"
          >
            <div className="text-amber-500 text-xl font-bold p-1 bg-amber-500/10 rounded-xl shrink-0 h-fit">
              ⚠️
            </div>
            <div className="flex-1 min-w-0 pr-2">
              <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest mb-1">
                Campo Obrigatório Ausente
              </h4>
              <p className="text-[11px] text-slate-300 font-semibold leading-relaxed">
                {alertMessage}
              </p>
            </div>
            <button
              onClick={() => setAlertMessage(null)}
              className="text-slate-400 hover:text-white bg-slate-950/80 p-1.5 rounded-lg border border-slate-800 hover:border-slate-700 transition self-start shrink-0 cursor-pointer"
            >
              ✕
            </button>
            <div className="absolute bottom-0 left-0 h-1 bg-amber-500 animate-shrink-width rounded-b-2xl"></div>
          </div>
        </>
      )}

      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl animate-fade-in text-slate-100">
      
      {/* Step Stepper Header Progress Tracker */}
      <div className="flex justify-between items-center mb-8 border-b border-slate-850 pb-6">
        
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <ClipboardList size={22} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Avaliação Atlas Go</h2>
            <p className="text-[11px] text-slate-400">Monte seu plano nutricional de alta performance</p>
          </div>
        </div>

        {/* Dynamic lights progress */}
        <div className="flex items-center space-x-2">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div 
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black transition-all ${
                  formStep >= step 
                    ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/15" 
                    : "bg-slate-950 text-slate-500 border border-slate-800"
                }`}
              >
                {step}
              </div>
              {step < 3 && (
                <div className={`w-8 h-[2px] mx-1 ${formStep > step ? "bg-emerald-500" : "bg-slate-800"}`}></div>
              )}
            </div>
          ))}
        </div>

      </div>

      {loading ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-white uppercase tracking-wider">Ajustando Parâmetros Nutricionais...</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Nosso motor inteligente está calculando seu superávit, definindo taxas de hidratação e estruturando um cardápio completo de acordo com o seu objetivo.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* STEP 1: COMPOSIÇÃO BIOMÉTRICA */}
          {formStep === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-850 pb-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                  <User size={16} className="text-emerald-400" />
                  <span>Passo 1: Identificação & Composição Biométrica</span>
                </h3>
                <p className="text-xs text-slate-400">Preencha suas informações físicas básicas para calibração.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Seu Nome Completo*</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => updateField("name", e.target.value)}
                    placeholder="Ex: Lucas Silva"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Sua Idade (anos)*</label>
                  <input
                    type="number"
                    required
                    value={formData.age}
                    onChange={e => updateField("age", e.target.value)}
                    placeholder="Ex: 27"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Altura (cm)*</label>
                  <input
                    type="number"
                    required
                    value={formData.height}
                    onChange={e => updateField("height", e.target.value)}
                    placeholder="Ex: 178"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Peso Corporal Atual (kg)*</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.weight}
                    onChange={e => updateField("weight", e.target.value)}
                    placeholder="Ex: 82.5"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Peso Ideal Objetivo (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.targetWeight || ""}
                    onChange={e => updateField("targetWeight", e.target.value)}
                    placeholder="Sua meta de peso. Ex: 75"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Sexo Biológico*</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Masculino", "Feminino"].map((gender) => {
                      const isActive = formData.sex === gender;
                      return (
                        <button
                          key={gender}
                          type="button"
                          onClick={() => updateField("sex", gender)}
                          className={`py-2 px-3 border rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            isActive 
                              ? "bg-slate-950 border-emerald-500 text-emerald-400 shadow-md"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <span className="text-[10px]">{gender === "Masculino" ? "♂" : "♀"}</span>
                          <span>{gender}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* STEP 2: PROTOCOLO ATIVIDADES & OBJETIVO */}
          {formStep === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-850 pb-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                  <Activity size={16} className="text-emerald-400" />
                  <span>Passo 2: Protocolo Fitness & Academia</span>
                </h3>
                <p className="text-xs text-slate-400">Determine seus gastos energéticos e objetivos primários de treino.</p>
              </div>

              {/* Grid Selector Goals */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider">Objetivo Primário do Aluno*</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sportsGoalsList.map((g) => {
                    const isActive = formData.goal === g.id;
                    return (
                      <div
                        key={g.id}
                        onClick={() => updateField("goal", g.id as SportsGoal)}
                        className={`p-3 rounded-2xl border cursor-pointer hover:border-emerald-500/50 transition flex items-start gap-3 ${
                          isActive
                            ? "bg-slate-950 border-emerald-500 shadow-lg text-white"
                            : "bg-slate-950/70 border-slate-850 text-slate-400"
                        }`}
                      >
                        <span className="text-xl p-1 bg-slate-900 rounded-xl">{g.icon}</span>
                        <div className="space-y-0.5">
                          <p className={`text-xs font-black ${isActive ? "text-emerald-400" : "text-slate-200"}`}>{g.name}</p>
                          <p className="text-[10px] leading-relaxed text-slate-400">{g.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Gym Frequencies & Durations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Vezes de Musculação por Semana*</label>
                  <select
                    value={formData.frequency}
                    onChange={e => updateField("frequency", e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  >
                    <option value="">Selecione...</option>
                    <option value="1">1 vez na semana (Leve)</option>
                    <option value="2">2 vezes na semana (Adaptando)</option>
                    <option value="3">3 vezes na semana (Regular)</option>
                    <option value="4">4 vezes na semana (Focado)</option>
                    <option value="5">5 vezes na semana (Avançado - Ótimo)</option>
                    <option value="6">6 vezes na semana (Frequência Alta - Atleta)</option>
                    <option value="7">7 vezes na semana (Ininterrupto)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Duração Média por Treino (Minutos)*</label>
                  <input
                    type="number"
                    required
                    value={formData.duration}
                    onChange={e => updateField("duration", e.target.value)}
                    placeholder="Ex: 60"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* general physical activity level multiplier selector */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider">Nível de Atividade Diária (fora à academia)</label>
                <div className="space-y-2">
                  {activityLevels.map((lvl) => {
                    const isActive = formData.activityLevel === lvl.id;
                    return (
                      <div
                        key={lvl.id}
                        onClick={() => updateField("activityLevel", lvl.id)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition text-left ${
                          isActive
                            ? "bg-slate-950 border-emerald-500 text-white"
                            : "bg-slate-950/50 border-slate-850 text-slate-400 hover:bg-slate-900"
                        }`}
                      >
                        <div>
                          <p className={`text-xs font-bold ${isActive ? "text-emerald-400" : "text-slate-300"}`}>
                            {lvl.name} <span className="font-mono text-[9px] text-slate-500">(Fator: {lvl.multiplier})</span>
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{lvl.desc}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isActive ? "border-emerald-500 bg-emerald-500/10" : "border-slate-800"
                        }`}>
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* STEP 3: PREFERÊNCIAS & NUTRIÇÃO */}
          {formStep === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-slate-850 pb-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                  <Coffee size={16} className="text-emerald-400" />
                  <span>Passo 3: Protocolo Nutricional & Preferências</span>
                </h3>
                <p className="text-xs text-slate-400">Personalize a quantidade de refeições, suplementos recomendados e restrições alimentares.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Refeições Desejadas por Dia*</label>
                  <select
                    value={formData.mealsCount}
                    onChange={e => updateField("mealsCount", e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  >
                    <option value="">Selecione...</option>
                    <option value="3">3 Refeições diárias (Leve / Pouco Tempo)</option>
                    <option value="4">4 Refeições diárias (Padrão Dinâmico)</option>
                    <option value="5">5 Refeições diárias (Recomendado Esportivo)</option>
                    <option value="6">6 Refeições diárias (Atleta / Alta digestão)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Alergias Alimentares (se houver)</label>
                  <input
                    type="text"
                    value={formData.allergies}
                    onChange={e => updateField("allergies", e.target.value)}
                    placeholder="Ex: Amendoim, Frutos do mar, Trigo"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Restrições Alimentares (se houver)</label>
                  <input
                    type="text"
                    value={formData.dietaryRestrictions}
                    onChange={e => updateField("dietaryRestrictions", e.target.value)}
                    placeholder="Ex: Intolerância a lactose, Vegano, Ovo-lacto"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Preferências / Alimentos Favoritos</label>
                  <input
                    type="text"
                    value={formData.preferences}
                    onChange={e => updateField("preferences", e.target.value)}
                    placeholder="Ex: Incluir ovos, mandioca, mamão"
                    className="w-full text-xs bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-white focus:outline-none"
                  />
                </div>

              </div>

              {/* Supplements choices checkboxes */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider">Suplementação De Interesse</label>
                <p className="text-[10px] text-slate-500">Selecione quais suplementos gostaria de receber indicações de uso nas suas refeições:</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {supplementPresets.map((sp) => {
                    const isChecked = (formData.supplements || []).includes(sp.id);
                    return (
                      <div
                        key={sp.id}
                        onClick={() => toggleSupplement(sp.id)}
                        className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer select-none transition ${
                          isChecked 
                            ? "bg-slate-950 border-emerald-500 text-white" 
                            : "bg-slate-950/40 border-slate-850 text-slate-400 hover:bg-slate-900"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded mt-0.5 border flex items-center justify-center shrink-0 ${
                          isChecked ? "bg-emerald-500 border-emerald-400 text-slate-950 text-[10px] font-black" : "border-slate-800 bg-slate-950"
                        }`}>
                          {isChecked && "✓"}
                        </div>
                        <div>
                          <p className={`text-xs font-bold leading-none ${isChecked ? "text-emerald-400" : "text-slate-300"}`}>{sp.label}</p>
                          <p className="text-[9px] text-slate-500 mt-1 leading-snug">{sp.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* Wizard Action Controls Bar */}
          <div className="flex justify-between items-center border-t border-slate-850 pt-6 mt-8">
            
            {formStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 hover:bg-slate-850 text-slate-400 border border-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1"
              >
                <ChevronLeft size={14} />
                <span>Anterior</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 hover:bg-slate-850 text-slate-400 border border-slate-800 rounded-xl text-xs font-bold transition"
              >
                Voltar
              </button>
            )}

            {formStep < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-5 py-2 hover:scale-[1.02] bg-slate-800 hover:bg-slate-705 text-white active:scale-95 rounded-xl text-xs font-black transition flex items-center gap-1"
              >
                <span>Seguinte</span>
                <ChevronRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-6 py-2.5 hover:scale-[1.03] bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/15"
              >
                <Sparkles size={14} />
                <span>Gerar Assessoria & Cardápio</span>
              </button>
            )}

          </div>

        </div>
      )}

    </div>
    </>
  );
}
