

const TECH_STACK = [
  {
    name: 'React 18',
    description: 'Modern UI with hooks, concurrent rendering, and component-based architecture',
    color: 'cyan',
    gradientFrom: 'from-cyan-500',
    gradientTo: 'to-cyan-600',
    bgGradient: 'from-cyan-50 to-cyan-100',
    borderColor: 'border-cyan-200',
    hoverBorder: 'hover:border-cyan-400',
    textColor: 'text-cyan-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12 10.11c1.03 0 1.87.84 1.87 1.89 0 1-.84 1.85-1.87 1.85S10.13 13 10.13 12c0-1.05.84-1.89 1.87-1.89M7.37 20c.63.38 2.01-.2 3.6-1.7-.52-.59-1.03-1.23-1.51-1.9a22.7 22.7 0 0 1-2.4-.36c-.51 2.14-.32 3.61.31 3.96m.71-5.74-.29-.51c-.11.29-.22.58-.29.86.27.06.57.11.88.16l-.3-.51m6.54-.76.81-1.5-.81-1.5c-.3-.53-.62-1-.91-1.47C13.17 9 12.6 9 12 9s-1.17 0-1.71.03c-.29.47-.61.94-.91 1.47L8.57 12l.81 1.5c.3.53.62 1 .91 1.47.54.03 1.11.03 1.71.03s1.17 0 1.71-.03c.29-.47.61-.94.91-1.47M12 6.78c-.19.22-.39.45-.59.72h1.18c-.2-.27-.4-.5-.59-.72m0 10.44c.19-.22.39-.45.59-.72h-1.18c.2.27.4.5.59.72M16.62 4c-.62-.38-2 .2-3.59 1.7.52.59 1.03 1.23 1.51 1.9.82.08 1.63.2 2.4.36.51-2.14.32-3.61-.32-3.96m-.7 5.74.29.51c.11-.29.22-.58.29-.86-.27-.06-.57-.11-.88-.16l.3.51m1.45-7.05c1.47.84 1.63 3.05 1.01 5.63 2.54.75 4.37 1.99 4.37 3.68s-1.83 2.93-4.37 3.68c.62 2.58.46 4.79-1.01 5.63-1.46.84-3.45-.12-5.37-1.95-1.92 1.83-3.91 2.79-5.38 1.95-1.46-.84-1.62-3.05-1-5.63-2.54-.75-4.37-1.99-4.37-3.68s1.83-2.93 4.37-3.68c-.62-2.58-.46-4.79 1-5.63 1.47-.84 3.46.12 5.38 1.95 1.92-1.83 3.91-2.79 5.37-1.95M17.08 12c.34.75.64 1.5.89 2.26 2.1-.63 3.28-1.53 3.28-2.26s-1.18-1.63-3.28-2.26c-.25.76-.55 1.51-.89 2.26M6.92 12c-.34-.75-.64-1.5-.89-2.26-2.1.63-3.28 1.53-3.28 2.26s1.18 1.63 3.28 2.26c.25-.76.55-1.51.89-2.26m9 2.26-.3.51c.31-.05.61-.1.88-.16-.07-.28-.18-.57-.29-.86l-.29.51m-9.82 1.85c.11.29.22.58.29.86.27-.06.57-.11.88-.16l-.29-.51-.88-.19m9.42-8.55c-.11-.29-.22-.58-.29-.86-.27.06-.57.11-.88.16l.29.51.88.19z"/>
      </svg>
    ),
  },
  {
    name: 'FastAPI',
    description: 'High-performance Python backend with automatic OpenAPI docs and async support',
    color: 'emerald',
    gradientFrom: 'from-emerald-500',
    gradientTo: 'to-emerald-600',
    bgGradient: 'from-emerald-50 to-emerald-100',
    borderColor: 'border-emerald-200',
    hoverBorder: 'hover:border-emerald-400',
    textColor: 'text-emerald-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12 0C5.375 0 0 5.375 0 12c0 6.627 5.375 12 12 12 6.626 0 12-5.373 12-12 0-6.625-5.373-12-12-12zm-.624 21.62v-7.528H7.19L13.203 2.38v7.528h4.029L11.376 21.62z"/>
      </svg>
    ),
  },
  {
    name: 'XGBoost',
    description: '4 ML models: Payment Behavior, Residual Value, Dealer Health, Market Risk',
    color: 'amber',
    gradientFrom: 'from-amber-500',
    gradientTo: 'to-orange-600',
    bgGradient: 'from-amber-50 to-orange-100',
    borderColor: 'border-amber-200',
    hoverBorder: 'hover:border-amber-400',
    textColor: 'text-amber-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
      </svg>
    ),
  },
  {
    name: 'SHAP',
    description: 'Explainable AI for transparent ML predictions with feature attribution',
    color: 'violet',
    gradientFrom: 'from-violet-500',
    gradientTo: 'to-purple-600',
    bgGradient: 'from-violet-50 to-purple-100',
    borderColor: 'border-violet-200',
    hoverBorder: 'hover:border-violet-400',
    textColor: 'text-violet-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
      </svg>
    ),
  },
  {
    name: 'AWS Bedrock',
    description: 'Managed foundation model service with enterprise security and scalability',
    color: 'orange',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-orange-600',
    bgGradient: 'from-orange-50 to-orange-100',
    borderColor: 'border-orange-200',
    hoverBorder: 'hover:border-orange-400',
    textColor: 'text-orange-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12.001 0L1.506 6v12l10.495 6 10.494-6V6L12.001 0zm8.619 16.852l-8.619 4.926-8.619-4.926V7.148l8.619-4.926 8.619 4.926v9.704zM12 5.5v13l6.5-3.75V9.25L12 5.5z"/>
      </svg>
    ),
  },
  {
    name: 'Claude Sonnet 4',
    description: 'Advanced reasoning LLM for pricing rationale, risk narratives, and term sheets',
    color: 'purple',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-600',
    bgGradient: 'from-purple-50 to-purple-100',
    borderColor: 'border-purple-200',
    hoverBorder: 'hover:border-purple-400',
    textColor: 'text-purple-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
      </svg>
    ),
  },
  {
    name: 'PostgreSQL',
    description: 'Enterprise-grade relational database with ACID compliance and rich SQL features',
    color: 'blue',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    borderColor: 'border-blue-200',
    hoverBorder: 'hover:border-blue-400',
    textColor: 'text-blue-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M17.128 0a10.134 10.134 0 0 0-2.755.403l-.063.02A10.922 10.922 0 0 0 12.6.258C11.422.238 10.41.524 9.594 1 8.79.721 7.122.24 5.364.336 4.14.403 2.804.775 1.814 1.82.827 2.865.305 4.482.415 6.682c.03.607.203 1.597.49 2.879s.69 2.783 1.193 4.152c.503 1.37 1.054 2.6 1.915 3.436.43.419 1.022.771 1.72.742.49-.02.933-.235 1.315-.552.186.245.385.352.566.451.228.125.45.21.68.266.413.103 1.12.241 1.948.1.282-.047.579-.058.088a7.986 7.986 0 0 0 1.017-.25 2.24 2.24 0 0 1-.32.247c-.361.232-.974.46-1.953.39a.347.347 0 0 0-.356.206.353.353 0 0 0 .075.39c.016.02.666.774 2.054.774.758 0 1.622-.207 2.467-.901.549-.45 1.057-1.107 1.168-1.99l.074-.01c.46-.034.756-.095.995-.18.477 1.2 1.14 2.267 2.042 2.648.362.153.741.217 1.127.217.757 0 1.505-.296 2.078-.623a.353.353 0 0 0-.246-.66c-.503.187-1.166.369-1.716.278-.31-.051-.597-.178-.869-.449-.453-.452-.883-1.318-1.204-2.645a6.31 6.31 0 0 0 .893-.926c.776-1.004 1.254-2.318 1.243-3.998-.003-.554-.058-1.132-.273-1.72-.215-.588-.567-1.146-1.017-1.585-.676-.66-1.581-1.085-2.58-1.262a.347.347 0 0 0-.116-.178c-.263-.227-.58-.39-.96-.48C17.333.045 17.148.01 16.943 0h.184z"/>
      </svg>
    ),
  },
  {
    name: 'Tailwind CSS',
    description: 'Utility-first CSS framework for rapid, consistent UI development',
    color: 'sky',
    gradientFrom: 'from-sky-500',
    gradientTo: 'to-sky-600',
    bgGradient: 'from-sky-50 to-sky-100',
    borderColor: 'border-sky-200',
    hoverBorder: 'hover:border-sky-400',
    textColor: 'text-sky-600',
    icon: (
      <svg viewBox="0 0 24 24" className="w-8 h-8" fill="currentColor">
        <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z"/>
      </svg>
    ),
  },
];

export default function TechStackGrid() {
  return (
    <section className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Tech Stack</h2>
        <p className="text-gray-500">Enterprise-grade technologies powering intelligent pricing</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {TECH_STACK.map((tech) => (
          <div
            key={tech.name}
            className={`group relative bg-gradient-to-br ${tech.bgGradient} rounded-xl border ${tech.borderColor} p-5 ${tech.hoverBorder} hover:shadow-lg hover:shadow-${tech.color}-100 transition-all duration-200 cursor-pointer`}
          >
            {/* Icon */}
            <div className={`w-14 h-14 mx-auto mb-3 rounded-lg bg-gradient-to-br ${tech.gradientFrom} ${tech.gradientTo} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-200`}>
              {tech.icon}
            </div>
            
            {/* Name */}
            <h3 className={`text-sm font-semibold ${tech.textColor} text-center mb-2`}>{tech.name}</h3>
            
            {/* Description tooltip */}
            <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-gradient-to-br ${tech.gradientFrom} ${tech.gradientTo} text-white text-xs rounded-lg p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 shadow-xl`}>
              {tech.description}
              <div className={`absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent`} style={{ borderTopColor: 'inherit' }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
