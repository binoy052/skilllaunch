import { Resource } from '@/types';

const typeConfig: Record<string, { icon: string; color: string; label: string }> = {
  video: { icon: '🎥', color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Video' },
  article: { icon: '📝', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'Article' },
  checklist: { icon: '✅', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'Checklist' },
  template: { icon: '📋', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'Template' },
  tool: { icon: '🛠️', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', label: 'Tool' },
};

interface ResourceCardProps {
  resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  const typeInfo = typeConfig[resource.type] || { icon: '📄', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: resource.type };

  return (
    <div className="glass-card rounded-2xl p-5 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-500/30 transition-all duration-300 flex flex-col h-full group">
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
          {typeInfo.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${typeInfo.color}`}>
              {typeInfo.label}
            </span>
            {resource.category && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 capitalize">
                {resource.category}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <h3 className="font-outfit font-bold text-white text-base mb-2 line-clamp-2 group-hover:text-violet-300 transition-colors">
        {resource.title}
      </h3>
      <p className="text-gray-400 text-sm mb-4 line-clamp-2 flex-1">{resource.description}</p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        {resource.duration && (
          <span className="text-xs text-gray-500 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {resource.duration}
          </span>
        )}
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="ml-auto flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors group/link"
        >
          Open Resource
          <svg className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );
}
